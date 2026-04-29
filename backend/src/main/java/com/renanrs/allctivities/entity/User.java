package com.renanrs.allctivities.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true, length = 14)
    private String cpf;

    @Column(nullable = false)
    private String password;

    @Column(nullable = true)
    private String avatar;

    @Column(nullable = false, columnDefinition = "integer default 0")
    private Integer xp = 0;

    @Column(nullable = false, columnDefinition = "integer default 0")
    private Integer level = 0;

    @Column(name = "deleted_at", nullable = true)
    private LocalDate deletedAt;

    // N:N -> Achievements (via UserAchievements)
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<UserAchievement> userAchievements = new ArrayList<>();

    // 1:N -> Preferences
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Preference> preferences = new ArrayList<>();

    // 1:N -> Activities (criador)
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Activity> activities = new ArrayList<>();

    // 1:N -> ActivityParticipants
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<ActivityParticipant> participants = new ArrayList<>();


}
