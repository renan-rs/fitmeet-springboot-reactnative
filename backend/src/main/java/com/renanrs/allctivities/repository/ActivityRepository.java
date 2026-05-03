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

    @Query("""
            SELECT a FROM Activity a
            WHERE a.deletedAt IS NULL AND a.completedAt IS NULL
            ORDER BY CASE WHEN a.activityType.id IN :preferredTypeIds THEN 0 ELSE 1 END
            """)
    List<Activity> findAllActiveWithPreferencePriority(@Param("preferredTypeIds") List<UUID> preferredTypeIds);

    // Activities created by a specific user
    Page<Activity> findByCreator(User creator, Pageable pageable);

    List<Activity> findByCreator(User creator);

    // Activities where the user is a participant
    @Query("SELECT a FROM Activity a JOIN a.participants p WHERE p.user = :user")
    Page<Activity> findByParticipant(@Param("user") User user, Pageable pageable);

    @Query("SELECT a FROM Activity a JOIN a.participants p WHERE p.user = :user")
    List<Activity> findAllByParticipant(@Param("user") User user);
}
