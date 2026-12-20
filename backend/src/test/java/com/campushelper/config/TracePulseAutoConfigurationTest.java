package com.campushelper.config;

import io.tracepulse.starter.LatestSnapshot;
import io.tracepulse.starter.TracePulseAutoConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.context.annotation.ImportCandidates;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class TracePulseAutoConfigurationTest {

    @Test
    void starterIsRegisteredThroughAutoConfigurationImports() {
        assertThat(ImportCandidates.load(AutoConfiguration.class, getClass().getClassLoader()))
                .containsOnlyOnce(TracePulseAutoConfiguration.class.getName());
    }

    @Test
    void applicationConfigActivatesTracePulseCapture() {
        new WebApplicationContextRunner()
                .withInitializer(new ConfigDataApplicationContextInitializer())
                .withConfiguration(AutoConfigurations.of(TracePulseAutoConfiguration.class))
                .withPropertyValues("tracepulse.mode=memory")
                .run(context -> {
                    assertThat(context).hasNotFailed();
                    assertThat(context).hasSingleBean(LatestSnapshot.class);
                });
    }
}
