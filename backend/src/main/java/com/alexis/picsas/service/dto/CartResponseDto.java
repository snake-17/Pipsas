package com.alexis.picsas.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartResponseDto {
    private Integer orderId;
    private String status;
    private BigDecimal total;
    private List<CartItemDto> items;
}
