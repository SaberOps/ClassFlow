package com.classflow.backendspringboot.academic;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AcademicClassRepository extends JpaRepository<AcademicClass, Long> {
    List<AcademicClass> findAllByOrderByNameAsc();

    @Query(value = "select * from classes where id = :classId for update", nativeQuery = true)
    Optional<AcademicClass> findByIdForUpdate(@Param("classId") Long classId);

    @Query(value = "select * from classes where filiere_id = :filiereId order by id for update", nativeQuery = true)
    List<AcademicClass> findAllByFiliereIdForUpdate(@Param("filiereId") Long filiereId);

    @Query("select c.id from AcademicClass c where c.filiere.id = :filiereId")
    List<Long> findIdsByFiliereId(@Param("filiereId") Long filiereId);

    @Modifying
    @Query("delete from AcademicClass c where c.filiere.id = :filiereId")
    int deleteByFiliereId(@Param("filiereId") Long filiereId);
}
