package com.campushelper.entity;

public enum TaskCategory {
    EXPRESS("代取快递"),
    ERRAND("代买代办"),
    PRINT("打印复印"),
    STUDY("学习互助"),
    TECH("技术求助"),
    TEAMMATE("寻找队友"),
    OTHER("其他事务");

    private final String label;

    TaskCategory(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static boolean isValid(String value) {
        for (TaskCategory category : values()) {
            if (category.label.equals(value)) {
                return true;
            }
        }
        return false;
    }
}
