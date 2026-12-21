package com.searchhub.catalog;

import com.searchhub.catalog.model.Category;
import com.searchhub.catalog.service.ProductSearchService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ProductSearchServiceTest {
    private final ProductSearchService service = new ProductSearchService(null);

    @Test
    void normalizesQueryWithTrimAndLowercase() {
        assertEquals("alpha", service.normalizeQuery("  ALPHA  "));
        assertEquals("a+b", service.normalizeQuery("A+B"));
    }

    @Test
    void rejectsQueryOver80Chars() {
        assertThrows(IllegalArgumentException.class, () -> service.normalizeQuery("a".repeat(81)));
    }

    @Test
    void parsesValidCategoriesCaseSensitively() {
        assertEquals(Category.TOOLS, service.parseCategory("TOOLS"));
        assertNull(service.parseCategory("  "));
        assertThrows(IllegalArgumentException.class, () -> service.parseCategory("tools"));
        assertThrows(IllegalArgumentException.class, () -> service.parseCategory("TO"));
    }

    @Test
    void validatesPaginationBounds() {
        assertDoesNotThrow(() -> service.validatePagination(0, 20));
        assertThrows(IllegalArgumentException.class, () -> service.validatePagination(-1, 20));
        assertThrows(IllegalArgumentException.class, () -> service.validatePagination(1001, 20));
        assertThrows(IllegalArgumentException.class, () -> service.validatePagination(0, 0));
        assertThrows(IllegalArgumentException.class, () -> service.validatePagination(0, 101));
    }
}