package by.rozze.weblab4.entity;


import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Entity
@Table(name="results")
@NamedQueries({
        @NamedQuery(name = "Result.findByUser",
                query = "SELECT r FROM Result r WHERE r.owner.id = :userId ORDER BY r.timestamp DESC"),
        @NamedQuery(name = "Result.clearByUser",
                query = "DELETE FROM Result r WHERE r.owner.id = :userId")
})
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name="x_value",  nullable=false)
    private double x;
    @Column(name="y_value",  nullable=false)
    private double y;
    @Column(name="r_value",  nullable=false)
    private double r;
    @Column(name="timestamp_value",  nullable=false)
    private LocalDateTime timestamp;
    @Column(name="hit_value",  nullable=false)
    private boolean hit;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User owner;

    public Result(Long id, double x, double y, double r, LocalDateTime timestamp, boolean hit) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.r = r;
        this.timestamp = LocalDateTime.now();
        this.hit = hit;
    }

    public Result() {}

    public Result(double x, double y, double r, boolean hit, User owner) {
        this.x = x;
        this.y = y;
        this.r = r;
        this.hit = hit;
        this.owner = owner;
        this.timestamp = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public double getX() {
        return x;
    }

    public void setX(double x) {
        this.x = x;
    }

    public double getY() {
        return y;
    }

    public void setY(double y) {
        this.y = y;
    }

    public double getR() {
        return r;
    }

    public void setR(double r) {
        this.r = r;
    }

    public String getTimestamp() {
        return timestamp.format(DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm:ss"));
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isHit() {
        return hit;
    }

    public void setHit(boolean hit) {
        this.hit = hit;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}

