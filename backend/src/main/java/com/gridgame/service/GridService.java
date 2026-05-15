package com.gridgame.service;

import com.gridgame.model.Block;
import com.gridgame.model.dto.ClaimRequest;
import com.gridgame.model.dto.ClaimResponse;
import com.gridgame.repository.BlockRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class GridService {

    private final BlockRepository blockRepository;
    private final UserService userService;

    private static final int GRID_SIZE = 30;
    private static final long COOLDOWN_MS = 3000L;

    // userId -> timestamp of last successful claim
    private final Map<String, Long> cooldownMap = new ConcurrentHashMap<>();

    @PostConstruct
    public void initializeGrid() {
        long count = blockRepository.count();
        if (count == 0) {
            log.info("Seeding grid with {} blocks...", GRID_SIZE * GRID_SIZE);
            for (int row = 0; row < GRID_SIZE; row++) {
                for (int col = 0; col < GRID_SIZE; col++) {
                    int id = row * GRID_SIZE + col;
                    blockRepository.save(new Block(id, row, col, null, null, null, null));
                }
            }
            log.info("Grid seeded successfully.");
        } else {
            log.info("Grid already initialized with {} blocks.", count);
        }
    }

    public List<Block> getAllBlocks() {
        return blockRepository.findAllOrderedById();
    }

    @Transactional
    public ClaimResponse claimBlock(ClaimRequest request, String userName, String userColor) {
        String userId = request.getUserId();
        Integer blockId = request.getBlockId();

        // 1. Cooldown check (in-memory, no DB hit needed)
        long now = System.currentTimeMillis();
        Long lastClaim = cooldownMap.get(userId);
        if (lastClaim != null && (now - lastClaim) < COOLDOWN_MS) {
            long remainingMs = COOLDOWN_MS - (now - lastClaim);
            return new ClaimResponse(false,
                    String.format("Cooldown! Wait %.1fs", remainingMs / 1000.0),
                    null, userId);
        }

        // 2. Fetch block
        Block block = blockRepository.findById(blockId).orElse(null);
        if (block == null) {
            return new ClaimResponse(false, "Block not found", null, userId);
        }

        // 3. Track previous owner for leaderboard adjustment
        String previousOwnerId = block.getOwnerId();

        // 4. Claim the block (anyone can reclaim)
        block.setOwnerId(userId);
        block.setOwnerName(userName);
        block.setOwnerColor(userColor);
        block.setClaimedAt(LocalDateTime.now());
        blockRepository.save(block);

        // 5. Update cooldown timestamp
        cooldownMap.put(userId, now);

        // 6. Update leaderboard stats: decrement previous owner, increment new owner
        if (previousOwnerId != null && !previousOwnerId.equals(userId)) {
            userService.decrementUserBlockCount(previousOwnerId);
        }
        if (previousOwnerId == null || !previousOwnerId.equals(userId)) {
            userService.incrementUserBlockCount(userId);
        }

        return new ClaimResponse(true, "Block claimed!", block, userId);
    }

    /**
     * Returns remaining cooldown in milliseconds for the given user.
     * Returns 0 if the user is not on cooldown.
     */
    public long getRemainingCooldown(String userId) {
        Long lastClaim = cooldownMap.get(userId);
        if (lastClaim == null) return 0;
        long remaining = COOLDOWN_MS - (System.currentTimeMillis() - lastClaim);
        return Math.max(0, remaining);
    }
}
