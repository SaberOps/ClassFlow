package com.classflow.backendspringboot.academic;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AcademicClassRepository extends JpaRepository<AcademicClass, Long> {
    List<AcademicClass> findAllByOrderByNameAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from AcademicClass c where c.id = :classId")
    Optional<AcademicClass> findByIdForUpdate(@Param("classId") Long classId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from AcademicClass c where c.filiere.id = :filiereId order by c.id")
    List<AcademicClass> findAllByFiliereIdForUpdate(@Param("filiereId") Long filiereId);

    @Query("select c.id from AcademicClass c where c.filiere.id = :filiereId")
    List<Long> findIdsByFiliereId(@Param("filiereId") Long filiereId);

    @Modifying
    @Query("delete from AcademicClass c where c.filiere.id = :filiereId")
    int deleteByFiliereId(@Param("filiereId") Long filiereId);
}
