package by.rozze.weblab4.ejb;

import by.rozze.weblab4.entity.User;
import jakarta.ejb.Stateless;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import org.mindrot.jbcrypt.BCrypt;

@Stateless
public class Authorization {
    @PersistenceContext(unitName = "web4")
    private EntityManager entityManager;

    public User register(String login, String plainPassword) {
        if (login == null || login.isBlank() || plainPassword == null || plainPassword.length() < 4) {
            return null;
        }
        if (findByLogin(login) != null) {
            return null;
        }

        String hash = BCrypt.hashpw(plainPassword, BCrypt.gensalt(12));
        User user = new User(login, hash);
        entityManager.persist(user);
        entityManager.flush();
        return user;
    }
    public User login(String login, String password) {
        try {
            User user = entityManager.createQuery(
                            "SELECT u FROM User u WHERE u.login = :login", User.class)
                    .setParameter("login", login)
                    .getSingleResult();

            if (BCrypt.checkpw(password, user.getPassword())) {
                return user;
            }
            return null;
        } catch (NoResultException e) {
            return null;
        }
    }

    public User findByLogin(String login) {
        try {
            TypedQuery<User> q = entityManager.createNamedQuery("User.findByLogin", User.class);
            q.setParameter("login", login);
            return q.getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }
    public User getUserByLogin(String login) {
        try {
            return entityManager.createQuery(
                            "SELECT u FROM User u WHERE u.login = :login",
                            User.class
                    ).setParameter("login", login)
                    .getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }
}
