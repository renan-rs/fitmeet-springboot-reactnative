package com.renanrs.allctivities.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "activities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String description;

    @Column(name = "confirmation_code", nullable = false)
    private String confirmationCode;

    @Column(nullable = false)
    private String image;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "created_at", nullable = false)
    private LocalDate createdAt;

    @Column(name = "deleted_at", nullable = true)
    private LocalDate deletedAt;

    @Column(name = "completed_at", nullable = true)
    private LocalDate completedAt;

    @Column(name = "private", nullable = false, columnDefinition = "boolean default false")
    private Boolean isPrivate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "type", nullable = false)
    private ActivityType activityType;

    @OneToOne(mappedBy = "activity", cascade = CascadeType.ALL)
    private ActivityAddress address;

    @OneToMany(mappedBy = "activity", cascade = CascadeType.ALL)
    private List<ActivityParticipant> participants = new ArrayList<>();
}
