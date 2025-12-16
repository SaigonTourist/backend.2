import passport from 'passport';
import jwt from 'passport-jwt';
import local from 'passport-local';
import UserRepository from '../repositories/user.repository.js';
import { JWT_SECRET } from './config.js';

const LocalStrategy = local.Strategy;
const JWTStrategy = jwt.Strategy;
const ExtractJWT = jwt.ExtractJwt;

const userRepository = new UserRepository();

const initializePassport = () => {

    passport.use('register', new LocalStrategy(
        {
            passReqToCallback: true,
            usernameField: 'email'
        },
        async (req, username, password, done) => {
            try {
                const userData = {
                    first_name: req.body.first_name,
                    last_name: req.body.last_name,
                    email: req.body.email,
                    age: req.body.age,
                    password: req.body.password
                };

                const newUser = await userRepository.create(userData);
                return done(null, newUser);
            } catch (error) {
                return done(error);
            }
        }
    ));

    passport.use('login', new LocalStrategy(
        {
            usernameField: 'email'
        },
        async (username, password, done) => {
            try {
                const user = await userRepository.findByEmail(username);

                if (!user) {
                    return done(null, false, { message: 'Usuario no encontrado' });
                }

                const isValid = await userRepository.validatePassword(user, password);
                if (!isValid) {
                    return done(null, false, { message: 'Contraseña incorrecta' });
                }

                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    ));

    passport.use('jwt', new JWTStrategy(
        {
            jwtFromRequest: ExtractJWT.fromExtractors([cookieExtractor]),
            secretOrKey: JWT_SECRET
        },
        async (jwt_payload, done) => {
            try {
                const user = await userRepository.findById(jwt_payload.id);
                if (user) {
                    return done(null, user);
                }
                return done(null, false);
            } catch (error) {
                return done(error);
            }
        }
    ));

    passport.use('current', new JWTStrategy(
        {
            jwtFromRequest: ExtractJWT.fromExtractors([cookieExtractor]),
            secretOrKey: JWT_SECRET
        },
        async (jwt_payload, done) => {
            try {
                const user = await userRepository.findById(jwt_payload.id);
                if (user) {
                    return done(null, user);
                }
                return done(null, false, { message: 'Token inválido' });
            } catch (error) {
                return done(error);
            }
        }
    ));

    passport.serializeUser((user, done) => {
        done(null, user._id || user.id);
    });

    passport.deserializeUser(async (id, done) => {
        const user = await userRepository.findById(id);
        done(null, user);
    });
};

const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['jwt'];
    }
    return token;
};

export default initializePassport;