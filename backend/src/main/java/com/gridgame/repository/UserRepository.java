package com.gridgame.repository;

import com.gridgame.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, String> {

    @Query("SELECT u FROM User u WHERE u.blocksClaimed > 0 ORDER BY u.blocksClaimed DESC")
    List<User> findTopUsersByBlocksClaimed();
}
