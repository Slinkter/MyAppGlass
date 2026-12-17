import React from "react";
import { HStack, Icon, Input, InputGroup, Button, VStack } from "@chakra-ui/react";
import { Search } from "lucide-react";

interface SearchFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
}

const categories = ["todos", "vidrio", "aluminio", "accesorio", "consumible", "servicio"];

/** Buscador y categorías con el mismo patrón que los filtros de Presupuestos (campo y píldoras, sin tarjeta). */
export const SearchFilters: React.FC<SearchFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
}) => {
  return (
    <VStack align="stretch" gap="3">
      <InputGroup startElement={<Icon as={Search} boxSize="4" color="text.muted" />} w="full" maxW={{ md: "28rem" }}>
        <Input
          id="inventory-search"
          name="inventorySearch"
          variant="field"
          ps="10"
          type="search"
          inputMode="search"
          aria-label="Buscar en el inventario"
          placeholder="SKU, nombre o especificación"
          minH="12"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </InputGroup>

      <HStack gap="1.5" wrap="wrap" role="group" aria-label="Filtrar por categoría">
        {categories.map((cat) => (
          <Button
            key={cat}
            size="sm"
            minH="11"
            px="3"
            flexShrink={0}
            justifyContent="center"
            variant="pill"
            textTransform="capitalize"
            aria-pressed={selectedCategory === cat}
            onClick={() => onCategoryChange(cat)}
          >
            {cat}
          </Button>
        ))}
      </HStack>
    </VStack>
  );
};
