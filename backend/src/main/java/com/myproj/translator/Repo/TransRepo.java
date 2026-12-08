package com.myproj.translator.Repo;

import com.myproj.translator.Model.data;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransRepo extends JpaRepository<
    data, Integer> {

}
