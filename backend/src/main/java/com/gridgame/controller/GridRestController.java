package com.gridgame.controller;

import com.gridgame.model.Block;
import com.gridgame.model.User;
import com.gridgame.service.GridService;
import com.gridgame.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class GridRestController {

    private final GridService gridService;
    private final UserService userService;

    /** Initial load: fetch all 900 blocks */
    @GetMapping("/grid")
    public ResponseEntity<List<Block>> getGrid() {
        return ResponseEntity.ok(gridService.getAllBlocks());
    }

    /** Top 10 leaderboard */
    @GetMapping("/leaderboard")
    public ResponseEntity<List<User>> getLeaderboard() {
        return ResponseEntity.ok(userService.getLeaderboard());
    }

    /** Global stats */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(Map.of(
                "onlineUsers", userService.getOnlineCount(),
                "onlineUserList", userService.getOnlineUsers()
        ));
    }

    /** Health check */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OK");
    }
}
