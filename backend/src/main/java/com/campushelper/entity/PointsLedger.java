package com.campushelper.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PointsLedger {
    private Long id;
    private String stuId;
    private Long taskId;
    private String reason;
    private Integer amount;
    private LocalDateTime createdAt;
}
