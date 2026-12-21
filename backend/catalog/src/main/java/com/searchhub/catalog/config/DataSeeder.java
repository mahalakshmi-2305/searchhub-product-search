package com.searchhub.catalog.config;

import com.searchhub.catalog.model.Category;
import com.searchhub.catalog.model.Product;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final MongoTemplate mongoTemplate;

    public DataSeeder(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(String... args) {
        if (mongoTemplate.estimatedCount(Product.class) > 0) {
            return;
        }
        List<Product> fixtures = List.of(
            new Product("FIX-001", "Alpha Drill", Category.TOOLS, 10000, true),
            new Product("FIX-002", "Alpha Drill", Category.TOOLS, 12000, true),
            new Product("FIX-003", "Alpha Driver", Category.TOOLS, 8500, true),
            new Product("FIX-004", "Alpha Hidden", Category.TOOLS, 9900, false),
            new Product("FIX-005", "A+B Adapter", Category.ELECTRONICS, 2500, true),
            new Product("FIX-006", "AB Adapter", Category.ELECTRONICS, 2200, true),
            new Product("FIX-007", "Alpha Notebook", Category.OFFICE, 1500, true),
            new Product("FIX-008", "Alpha book", Category.OFFICE, 1500, true)
        );
        mongoTemplate.insertAll(fixtures);
    }
}