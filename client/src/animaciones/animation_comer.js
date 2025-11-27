/**
 * Animación de Comer para Skinview3d
 * Simula el movimiento del brazo derecho llevando comida a la boca.
 */
export class EatingAnimation {
    constructor(speed = 1) {
        this.speed = speed;
        // El tiempo comienza en 0
        this.time = 0;
    }

    animate(player, time) {
        // Multiplicador de velocidad para que el movimiento sea rápido (masticar)
        // Ajusta el 15.0 si quieres que sea más lento o rápido
        const t = time * 15.0 * this.speed;

        if (player.skin) {
            // --- Brazo Derecho (El que come) ---

            // Rotación X: Levantar el brazo hacia la cara.
            // -1.8 radianes coloca el brazo arriba, cerca de la horizontal pero apuntando a la boca.
            // Math.cos(t) * 0.1 añade el movimiento rítmico de arriba a abajo.
            player.skin.rightArm.rotation.x = -1.8 + Math.cos(t) * 0.1;

            // Rotación Y: Inclinar el brazo hacia el centro de la cara.
            // -0.6 radianes gira el brazo hacia adentro.
            // Math.sin(t) * 0.1 añade un ligero movimiento lateral para naturalidad.
            player.skin.rightArm.rotation.y = -0.6 + Math.sin(t) * 0.1;

            // Rotación Z: Una ligera inclinación para que no se vea rígido.
            player.skin.rightArm.rotation.z = -0.2;
        }
    }
}