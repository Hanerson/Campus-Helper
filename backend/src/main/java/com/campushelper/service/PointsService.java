package com.campushelper.service;

import com.campushelper.entity.PointsLedger;
import com.campushelper.mapper.PointsLedgerMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PointsService {

    private final PointsLedgerMapper pointsLedgerMapper;

    @Transactional
    public void award(String stuId, Long taskId, String reason, int amount, int tasksDelta) {
        PointsLedger ledger = new PointsLedger();
        ledger.setStuId(stuId);
        ledger.setTaskId(taskId);
        ledger.setReason(reason);
        ledger.setAmount(amount);
        int rows = pointsLedgerMapper.insert(ledger);
        if (rows == 0) {
            log.info("积分已入账，跳过重复事件 task={} stu={} reason={}", taskId, stuId, reason);
            return;
        }
        pointsLedgerMapper.applyScore(stuId, amount, tasksDelta);
    }
}
