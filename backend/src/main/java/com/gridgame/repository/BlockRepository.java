package com.gridgame.repository;

import com.gridgame.model.Block;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlockRepository extends JpaRepository<Block, Integer> {

    @Query("SELECT b FROM Block b ORDER BY b.id ASC")
    List<Block> findAllOrderedById();
}
