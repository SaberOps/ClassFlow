package com.classflow.backendspringboot.academic;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@Transactional
class AcademicClassRepositoryPersistenceTest {

    @Autowired
    private FiliereRepository filieres;

    @Autowired
    private AcademicClassRepository classes;

    @Test
    void lockingClassQueriesRunAgainstMySql() {
        Filiere filiere = filieres.saveAndFlush(new Filiere("lock-test-" + UUID.randomUUID()));
        AcademicClass academicClass = classes.saveAndFlush(new AcademicClass(filiere, "Year 1"));

        assertEquals(
                academicClass.getId(),
                classes.findByIdForUpdate(academicClass.getId()).orElseThrow().getId());
        assertEquals(
                1,
                classes.findAllByFiliereIdForUpdate(filiere.getId()).size());
    }
}
