export interface HoneycombCell {
    /** SVG path of the cell. */
    path: string;
    /** 0 at the left edge, 1 at the right edge. */
    position: number;
}

const GAP = 0.88;
const CORNERS = [0, 1, 2, 3, 4, 5].map(corner => {
    const angle = (Math.PI / 3) * corner - Math.PI / 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
});

/** Pointed hexagons that cover a `width` × `height` area, ordered from left to right. */
export function honeycomb(width: number, height: number, radius: number): HoneycombCell[] {
    const columnStep = Math.sqrt(3) * radius;
    const rowStep = 1.5 * radius;
    const centers: { x: number; y: number }[] = [];
    for (let row = 0; row * rowStep <= height + radius; row += 1) {
        const offset = row % 2 === 0 ? 0 : columnStep / 2;
        for (let x = offset; x <= width + columnStep / 2; x += columnStep) {
            centers.push({ x, y: row * rowStep });
        }
    }
    return centers
        .sort((a, b) => a.x - b.x || a.y - b.y)
        .map(({ x, y }) => ({
            path: `M${CORNERS.map(corner => `${(x + corner.x * radius * GAP).toFixed(1)} ${(y + corner.y * radius * GAP).toFixed(1)}`).join('L')}Z`,
            position: Math.min(x / width, 1),
        }));
}

/** How many of `total` cells are filled at `progress` (0…1): any progress shows, only the full amount fills the last cell. */
export function filledCells(progress: number, total: number): number {
    if (progress <= 0) return 0;
    if (progress >= 1) return total;
    return Math.min(Math.max(Math.floor(progress * total), 1), total - 1);
}
