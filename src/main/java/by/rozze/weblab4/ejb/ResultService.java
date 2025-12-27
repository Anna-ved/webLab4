package by.rozze.weblab4.ejb;

import by.rozze.weblab4.entity.Result;
import by.rozze.weblab4.entity.TrustedDevice;
import by.rozze.weblab4.entity.User;
import jakarta.ejb.Stateless;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import java.time.LocalDateTime;
import java.util.List;

@Stateless
public class ResultService {

    @PersistenceContext(unitName = "web4")
    private EntityManager em;

    public Result checkAndSave(double x, double y, double r, User owner) {
        boolean hit = checkHit(x, y, r);

        Result result = new Result(x, y, r, hit, owner);
        result.setTimestamp(LocalDateTime.now());

        em.persist(result);
        return result;
    }

    public static boolean checkHit(double x, double y, double r) {
        return isRect(x, y, r) || isTriangle(x, y, r) || isCircle(x, y, r);
    }

    private static boolean isTriangle(double x, double y, double r) {
        double absR = Math.abs(r);
        if (r >= 0) {
            return x >= 0.0 && x <= absR && y >= 0.0 && y <= absR / 2.0 && (2*y + x) <= absR;
        } else {
            return x <= 0.0 && x >= -absR && y <= 0.0 && y >= -absR / 2.0 && (2*y + x) >= -absR;
        }
    }

    private static boolean isRect(double x, double y, double r) {
        double absR = Math.abs(r);
        if (r >= 0) {
            return x <= 0.0 && y >= 0.0 && x >= -absR / 2.0 && y <= absR;
        } else {
            return x >= 0.0 && y <= 0.0 && x <= absR / 2.0 && y >= -absR;
        }
    }

    private static boolean isCircle(double x, double y, double r) {
        double absR = Math.abs(r);
        if (r >= 0) {
            return x <= 0.0 && y <= 0.0 && x * x + y * y <= (absR / 2.0) * (absR / 2.0);
        } else {
            return x >= 0.0 && y >= 0.0 && x * x + y * y <= (absR / 2.0) * (absR / 2.0);
        }
    }

    public List<Result> getHistory(User user) {
        return em.createNamedQuery("Result.findByUser", Result.class)
                .setParameter("userId", user.getId())
                .getResultList();
    }

    public void saveTrustedDevice(String login, String fingerprint) {
        Long count = em.createQuery(
                        "SELECT COUNT(t) FROM TrustedDevice t WHERE t.login = :login AND t.fingerprint = :fp", Long.class)
                .setParameter("login", login)
                .setParameter("fp", fingerprint)
                .getSingleResult();

        if (count == 0) {
            em.persist(new TrustedDevice(login, fingerprint));
        }
    }
    public Long countTrustedDevices(String login, String fingerprint) {
        return em.createQuery(
                        "SELECT COUNT(t) FROM TrustedDevice t WHERE t.login = :login AND t.fingerprint = :fp", Long.class)
                .setParameter("login", login)
                .setParameter("fp", fingerprint)
                .getSingleResult();
    }
}