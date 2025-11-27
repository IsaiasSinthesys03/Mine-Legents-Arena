import React, { useEffect, useRef } from 'react';
import * as skinview3d from 'skinview3d';
import { EatingAnimation } from '../animaciones/animation_comer';

const SkinViewer = ({
    skinUrl,
    action = 'idle',
    zoom = 1.1,           // Prop para el zoom
    offsetY = -18,        // Prop para la altura del personaje
    cameraDistance = 62   // Prop para la distancia de la cámara
}) => {
    // Usamos una referencia para el elemento <canvas>
    const canvasRef = useRef(null);
    // Usamos una referencia para guardar la instancia del visor (el objeto que controla el 3D)
    const viewerRef = useRef(null);

    // --- 1. INICIALIZACIÓN (Solo ocurre una vez al montar) ---
    useEffect(() => {
        if (!canvasRef.current) return;

        // Instanciamos skinview3d en el canvas
        const viewer = new skinview3d.SkinViewer({
            canvas: canvasRef.current,
            width: canvasRef.current.clientWidth || 300,
            height: canvasRef.current.clientHeight || 400,
            skin: skinUrl // Carga inicial
        });

        // Configuración de cámara y controles
        viewer.fov = 70;
        viewer.zoom = zoom;
        viewer.playerObject.position.y = offsetY;
        viewer.camera.position.z = cameraDistance;

        viewerRef.current = viewer;

        // ResizeObserver para manejar cambios de tamaño del contenedor
        const resizeObserver = new ResizeObserver(() => {
            if (canvasRef.current) {
                viewer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
            }
        });
        resizeObserver.observe(canvasRef.current);

        return () => {
            resizeObserver.disconnect();
            viewer.dispose();
        };
    }, []); // Solo al montar

    // --- 2. ACTUALIZACIÓN DE PROPS DINÁMICAS ---
    useEffect(() => {
        if (!viewerRef.current) return;
        const viewer = viewerRef.current;

        viewer.zoom = zoom;
        viewer.playerObject.position.y = offsetY;
        viewer.camera.position.z = cameraDistance;
    }, [zoom, offsetY, cameraDistance]);

    // --- 3. MANEJO DE CAMBIO DE SKIN ---
    useEffect(() => {
        if (!viewerRef.current) return;

        // Si hay URL, la cargamos. Si no, cargamos null (o podrías poner una skin de Steve base64 por defecto)
        if (skinUrl) {
            viewerRef.current.loadSkin(skinUrl)
                .catch(e => console.error("Error cargando skin:", e));
        }
    }, [skinUrl]); // Se ejecuta cada vez que cambia la prop skinUrl

    // --- 4. MANEJO DE ANIMACIONES (Mapping de tus acciones 'idle', 'attack', etc.) ---
    useEffect(() => {
        if (!viewerRef.current) return;
        const viewer = viewerRef.current;

        // Reseteamos estado previo
        viewer.animation = null;
        viewer.autoRotate = false;

        // Mapeamos tus acciones a las animaciones de la librería
        if (action === 'idle') {
            viewer.animation = new skinview3d.IdleAnimation();
            viewer.animation.speed = 1;
        }
        else if (action === 'walk') {
            viewer.animation = new skinview3d.WalkingAnimation();
            viewer.animation.speed = 1;
        }
        else if (action === 'run') {
            viewer.animation = new skinview3d.RunningAnimation();
            viewer.animation.speed = 1;
        }
        else if (action === 'attack') {
            // skinview3d no tiene "attack" nativo, usamos Running como proxy rápido
            viewer.animation = new skinview3d.RunningAnimation();
            viewer.animation.speed = 3;
        }
        else if (action === 'eat') {
            viewer.animation = new EatingAnimation();
            viewer.animation.speed = 1;
        }
        else if (action === 'damage') {
            // "RotatingAnimation" no existe en skinview3d. 
            // Para simular el daño (giro loco), usamos autoRotate.
            viewer.autoRotate = true;
            viewer.autoRotateSpeed = 20;
        }

    }, [action]);

    // --- 5. RENDER ---
    // Importante: skinview3d necesita un <canvas>, no un <div>
    return (
        <canvas
            ref={canvasRef}
            className="w-full h-full"
            style={{ display: 'block' }} // Asegura que se comporte bien en el layout
        />
    );
};

export default SkinViewer;