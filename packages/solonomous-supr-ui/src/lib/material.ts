/** Surface materials (CONTRACT.md "Materials"): one recipe; the active theme's --sf-mat-* values decide the look. */
export type Material = "solid" | "frosted" | "glass" | "floating"

const MATERIAL_CLASS: Record<Material, string> = {
  solid: "sf-mat-solid",
  frosted: "sf-mat-frosted",
  glass: "sf-mat-glass",
  floating: "sf-mat-floating",
}

/** The class that applies a material recipe. */
export function materialClass(material: Material = "solid"): string {
  return MATERIAL_CLASS[material]
}
