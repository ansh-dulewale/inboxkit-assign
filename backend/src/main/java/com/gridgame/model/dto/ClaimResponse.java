package com.gridgame.model.dto;

import com.gridgame.model.Block;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ClaimResponse {
    private boolean success;
    private String message;
    private Block block;
    private String requesterId;
}
