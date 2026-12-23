import { landmarks } from "../content/landmarks";
import type { Vector } from "../math/vector";

export class NavigationController {
    getNearbyLandmark(vector: Vector) {
        return landmarks.find((landmark) => {
            const distance = Math.hypot(
                vector.x - landmark.position.x,
                vector.y - landmark.position.y
            );

            return distance <= landmark.radius;
        });
    }
}