package com.campushelper.storage;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ImageOwnershipValidatorTest {

    private final ImageOwnershipValidator validator = new ImageOwnershipValidator();

    @Test
    void validatesImageOwnership() {
        // 他人的 /media 图片被拒绝
        assertThrows(IllegalArgumentException.class,
                () -> validator.validate("[\"/media/tasks/other-user/abc.png\"]", "241250001"));

        // 自己上传的图片被接受
        List<String> own = validator.validate("[\"/media/tasks/241250001/abc.png\"]", "241250001");
        assertEquals(List.of("/media/tasks/241250001/abc.png"), own);

        // 种子资源等非 /media 地址原样放行
        List<String> seed = validator.validate("[\"/images/seed.jpg\"]", "241250001");
        assertEquals(List.of("/images/seed.jpg"), seed);
    }
}
