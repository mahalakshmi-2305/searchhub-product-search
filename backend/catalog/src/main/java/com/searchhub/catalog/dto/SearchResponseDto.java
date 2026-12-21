package com.searchhub.catalog.dto;

import java.util.List;

public record SearchResponseDto(
    List<ProductItemDto> items,
    int page,
    int size,
    long total,
    int totalPages
) {}