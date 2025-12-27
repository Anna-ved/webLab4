package by.rozze.weblab4.rest;

import by.rozze.weblab4.entity.Result;
import by.rozze.weblab4.entity.User;
import by.rozze.weblab4.ejb.Authorization;
import by.rozze.weblab4.ejb.ResultService;
import by.rozze.weblab4.security.CertFingerprintUtil;

import jakarta.ejb.EJB;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Path("/")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ApiController {

    @EJB
    private Authorization authorization;

    @EJB
    private ResultService resultService;

    @Context
    private HttpServletRequest request;

    private User getCurrentUser() {
        HttpSession session = request.getSession(false);
        return (session != null) ? (User) session.getAttribute("user") : null;
    }
    @POST
    @Path("/register")
    public Response register(Map<String, String> credentials) {
        String login = credentials.get("login");
        String password = credentials.get("password");

        User user = authorization.register(login, password);
        if (user == null) {
            return Response.status(400).entity(Map.of("error", "Login already exists or invalid data")).build();
        }
        request.getSession().setAttribute("user", user);
        return Response.ok(Map.of("message", "Registered and logged in", "login", user.getLogin())).build();
    }
    @POST
    @Path("/login")
    public Response login(Map<String, String> credentials) {
        String login = credentials.get("login");
        String password = credentials.get("password");
        String clientCertPem = credentials.get("clientCert");

        try {
            User user = authorization.login(login, password);
            if (user == null) {
                return Response.status(401).entity(Map.of("error", "Invalid login or password")).build();
            }
            if (clientCertPem != null && !clientCertPem.trim().isEmpty()) {
                String fingerprint = CertFingerprintUtil.sha256HexFromPem(clientCertPem);
                if (fingerprint != null) {
                    resultService.saveTrustedDevice(user.getLogin(), fingerprint);
                }
            }


            request.getSession().setAttribute("user", user);
            return Response.ok(Map.of(
                    "message", "Logged in",
                    "login", user.getLogin(),
                    "userId", user.getId()
            )).build();

        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(500).entity(Map.of("error", "Server error")).build();
        }
    }
    @POST
    @Path("/login/passwordless")
    @Consumes(MediaType.APPLICATION_JSON)
    public Response passwordlessLogin(Map<String, String> credentials) {

        String login = credentials.get("login");
        String clientCertPem = credentials.get("clientCert");

        if (login == null || clientCertPem == null || clientCertPem.isBlank()) {
            return Response.status(400)
                    .entity(Map.of("error", "Login and certificate required"))
                    .build();
        }

        String fingerprint = CertFingerprintUtil.sha256HexFromPem(clientCertPem);
        if (fingerprint == null) {
            return Response.status(400)
                    .entity(Map.of("error", "Invalid certificate"))
                    .build();
        }

        Long count = resultService.countTrustedDevices(login, fingerprint);
        if (count == 0) {
            return Response.status(403)
                    .entity(Map.of("error", "Device not trusted"))
                    .build();
        }

        User user = authorization.getUserByLogin(login);
        if (user == null) {
            return Response.status(404).build();
        }

        request.getSession().setAttribute("user", user);

        return Response.ok(Map.of(
                "message", "Logged in (passwordless)",
                "login", user.getLogin(),
                "userId", user.getId()
        )).build();
    }


    @GET
    @Path("/logout")
    public Response logout() {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return Response.ok(Map.of("message", "Logged out")).build();
    }
    @POST
    @Path("/points")
    public Response addPoint(Map<String, Double> pointData) {
        User user = getCurrentUser();

        if (user == null) {
            return Response.status(401).entity(Map.of("error", "Unauthorized")).build();
        }

        Double x = pointData.get("x");
        Double y = pointData.get("y");
        Double r = pointData.get("r");

        if (x == null || y == null || r == null) {
            return Response.status(400).entity(Map.of("error", "Invalid parameters")).build();
        }

        Result result = resultService.checkAndSave(x, y, r, user);
        return Response.ok(resultToMap(result)).build();
    }

    @GET
    @Path("/user")
    public Response getCurrentUserInfo() {
        User user = getCurrentUser();
        if (user == null) {
            return Response.status(401).build();
        }
        return Response.ok(Map.of(
                "login", user.getLogin(),
                "userId", user.getId()
        )).build();
    }

    @GET
    @Path("/points")
    public Response getHistory() {
        User user = getCurrentUser();
        if (user == null) {
            return Response.status(401).entity(Map.of("error", "Unauthorized")).build();
        }

        List<Result> history = resultService.getHistory(user);
        return Response.ok(history.stream().map(this::resultToMap).toList()).build();
    }

    private Map<String, Object> resultToMap(Result r) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", r.getId());
        map.put("x", r.getX());
        map.put("y", r.getY());
        map.put("r", r.getR());
        map.put("hit", r.isHit());
        map.put("timestamp", r.getTimestamp());
        return map;
    }
}