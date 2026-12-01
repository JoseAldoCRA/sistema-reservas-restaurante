// Verificar los permisos del usuario autenticado
function autorizarRoles(...rolesPermitidos) {

    return function (req, res, next) {

        // Comprobar que el usuario este autenticado
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: "Se requiere autenticacion",
            });
        }

        // Comprobar que el usuario tenga un rol permitido
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: "No tienes permisos para realizar esta operacion",
            });
        }

        // Permitir continuar con la solicitud
        return next();
    };
}

module.exports = autorizarRoles;