package com.searchhub.catalog.service;

import com.searchhub.catalog.dto.ProductItemDto;
import com.searchhub.catalog.dto.SearchResponseDto;
import com.searchhub.catalog.model.Category;
import com.searchhub.catalog.model.Product;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class ProductSearchService {
    private final MongoTemplate mongoTemplate;

    public ProductSearchService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public SearchResponseDto search(String rawQ, String rawCategory, int page, int size) {
        String q = normalizeQuery(rawQ);
        Category category = parseCategory(rawCategory);
        validatePagination(page, size);

        Criteria criteria = Criteria.where("active").is(true);
        if (category != null) {
            criteria = criteria.and("category").is(category);
        }
        if (!q.isEmpty()) {
            criteria = criteria.and("nameKey").regex("^" + Pattern.quote(q));
        }

        long total = mongoTemplate.count(new Query(criteria), Product.class);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / size);

        Query pageQuery = new Query(criteria)
            .with(Sort.by(Sort.Order.asc("nameKey"), Sort.Order.asc("_id")))
            .skip((long) page * size)
            .limit(size);

        List<ProductItemDto> items = mongoTemplate.find(pageQuery, Product.class).stream()
            .map(p -> new ProductItemDto(p.getId(), p.getName(), p.getCategory(), p.getPriceCents()))
            .toList();

        return new SearchResponseDto(items, page, size, total, totalPages);
    }

    public String normalizeQuery(String rawQ) {
        if (rawQ == null) return "";
        String trimmed = rawQ.trim();
        if (trimmed.length() > 80) {
            throw new IllegalArgumentException("q must be at most 80 characters after trimming.");
        }
        return trimmed.toLowerCase(Locale.ROOT);
    }

    public Category parseCategory(String rawCategory) {
        if (rawCategory == null) return null;
        String trimmed = rawCategory.trim();
        if (trimmed.isEmpty()) return null;
        try {
            return Category.valueOf(trimmed);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid category. Allowed: TOOLS, OFFICE, ELECTRONICS.");
        }
    }

    public void validatePagination(int page, int size) {
        if (page < 0 || page > 1000) {
            throw new IllegalArgumentException("page must be between 0 and 1000.");
        }
        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("size must be between 1 and 100.");
        }
    }
}