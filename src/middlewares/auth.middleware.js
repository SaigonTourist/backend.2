import passport from 'passport';

export const isAuthenticated = (req, res, next) => {
    passport.authenticate('current', { session: false }, (err, user, info) => {
        if (err) {
            return res.status(500).json({ status: 'error', error: err.message });
        }

        if (!user) {
            return res.status(401).json({
                status: 'error',
                error: 'No autenticado. Por favor, inicia sesión.'
            });
        }

        req.user = user;
        next();
    })(req, res, next);
};

export const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            status: 'error',
            error: 'No autenticado'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            status: 'error',
            error: 'Acceso denegado. Se requieren permisos de administrador.'
        });
    }
    next();
};

export const isUser = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            status: 'error',
            error: 'No autenticado'
        });
    }

    if (req.user.role !== 'user' && req.user.role !== 'premium') {
        return res.status(403).json({
            status: 'error',
            error: 'Acceso denegado. Esta función es solo para usuarios.'
        });
    }
    next();
};

export const checkRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                status: 'error',
                error: 'No autenticado'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                status: 'error',
                error: `Acceso denegado. Se requiere uno de estos roles: ${roles.join(', ')}`
            });
        }
        next();
    };
};
