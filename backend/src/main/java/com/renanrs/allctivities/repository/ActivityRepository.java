package com.renanrs.allctivities.repository;

import com.renanrs.allctivities.entity.Activity;
import com.renanrs.allctivities.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ActivityRepository extends JpaRepository<Activity, UUID> {

    Optional<Activity> findByIdAndDeletedAtIsNull(UUID id);

    // Public listing — exclude deleted and concluded
    Page<Activity> findByDeletedAtIsNullAndCompletedAtIsNull(Pageable pageable);

    Page<Activity> findByDeletedAtIsNullAndCompletedAtIsNullAndActivityType_Id(UUID typeId, Pageable pageable);

    List<Activity> findByDeletedAtIsNullAndCompletedAtIsNull(Sort sort);

    List<Activity> findByDeletedAtIsNullAndCompletedAtIsNullAndActivityType_Id(UUID typeId, Sort sort);

    // Public listing with preference-type priority (preferred types shown first)
    @Query(value = """
            SELECT a FROM Activity a
            WHERE a.deletedAt IS NULL AND a.completedAt IS NULL
            ORDER BY CASE WHEN a.activityType.id IN :preferredTypeIds THEN 0 ELSE 1 END
            """,
            countQuery = """
            SELECT COUNT(a) FROM Activity a
            WHERE a.deletedAt IS NULL AND a.completedAt IS NULL
            """)
    Page<Activity> findActiveWithPreferencePriority(
            @Param("preferredTypeIds") List<UUID> preferredTypeIds,
            Pageable pageable);

    // Creator activities — excludes deleted, concluded at end
    @Query(value = """
            SELECT a FROM Activity a
            WHERE a.creator = :creator AND a.deletedAt IS NULL
            ORDER BY CASE WHEN a.completedAt IS NULL THEN 0 ELSE 1 END, a.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(a) FROM Activity a
            WHERE a.creator = :creator AND a.deletedAt IS NULL
            """)
    Page<Activity> findByCreatorActive(@Param("creator") User creator, Pageable pageable);

    @Query("""
            SELECT a FROM Activity a
            WHERE a.creator = :creator AND a.deletedAt IS NULL
            ORDER BY CASE WHEN a.completedAt IS NULL THEN 0 ELSE 1 END, a.createdAt DESC
            """)
    List<Activity> findAllByCreatorActive(@Param("creator") User creator);

    // Activities where the user is a participant — excludes deleted, concluded at end
    @Query(value = """
            SELECT a FROM Activity a JOIN a.participants p
            WHERE p.user = :user AND a.deletedAt IS NULL
            ORDER BY CASE WHEN a.completedAt IS NULL THEN 0 ELSE 1 END, a.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(a) FROM Activity a JOIN a.participants p
            WHERE p.user = :user AND a.deletedAt IS NULL
            """)
    Page<Activity> findByParticipantActive(@Param("user") User user, Pageable pageable);

    @Query("""
            SELECT a FROM Activity a JOIN a.participants p
            WHERE p.user = :user AND a.deletedAt IS NULL
            ORDER BY CASE WHEN a.completedAt IS NULL THEN 0 ELSE 1 END, a.createdAt DESC
            """)
    List<Activity> findAllByParticipantActive(@Param("user") User user);
}
