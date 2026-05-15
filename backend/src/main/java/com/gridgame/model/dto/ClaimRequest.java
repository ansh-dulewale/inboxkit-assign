package com.gridgame.model.dto;

import lombok.Data;

@Data
public class ClaimRequest {
    private String userId;
    private Integer blockId;
}
