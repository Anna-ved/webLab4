package by.rozze.weblab4.rest;

import by.rozze.weblab4.entity.Result;
import by.rozze.weblab4.entity.User;
import by.rozze.weblab4.ejb.ResultService;
import jakarta.ejb.EJB;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.time.LocalDateTime;

@Path("/api")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PointController {

    @EJB
    private ResultService resultService;

    @Context
    private HttpServletRequest request;

    private User getCurrentUser() {
        HttpSession session = request.getSession(false);
        return (session != null) ? (User) session.getAttribute("user") : null;
    }

    @POST
    @Path("/points")
    public Response addPoint(PointRequest req) {
        User user = getCurrentUser();
        if (user == null) {
            return Response.status(401).build();
        }

        Result result = resultService.checkAndSave(req.x, req.y, req.r, user);

        return Response.ok(result).build();
    }

    @OPTIONS
    @Path("{path : .*}")
    public Response options() {
        return Response.ok()
                .header("Access-Control-Allow-Origin", "http://localhost:3000")
                .header("Access-Control-Allow-Credentials", "true")
                .header("Access-Control-Allow-Headers", "origin, content-type, accept, authorization")
                .header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, HEAD")
                .build();
    }
}

class PointRequest {
    public double x;
    public double y;
    public double r;
}