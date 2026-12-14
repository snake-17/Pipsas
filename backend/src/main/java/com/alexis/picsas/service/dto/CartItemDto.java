package com.alexis.picsas.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDto {
    private Integer idItem;
    private Integer idPizza;
    private String pizzaName;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
}
