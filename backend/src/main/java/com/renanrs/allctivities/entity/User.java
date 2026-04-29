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
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true, length = 14)
    private String cpf;

    @Column(nullable = false)
    private String password;

    private String avatar;

    //@Column(columnDefinition = "int default 0")
    private Integer xp = 0;

    //@Column(columnDefinition = "int default 0")
    private Integer level = 0;

    @Column(name = "deleted_at")
    private LocalDate deletedAt;

    @JsonIgnore
    @OneToMany(mappedBy = "user")
    private List<UserAchievement> userAchievements = new ArrayList<>();
}
