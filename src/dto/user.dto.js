export class UserDTO {
    constructor(user) {
        this.id = user._id;
        this.first_name = user.first_name;
        this.last_name = user.last_name;
        this.email = user.email;
        this.age = user.age;
        this.role = user.role;
        this.cart = user.cart;
        this.full_name = `${user.first_name} ${user.last_name}`;

    }
}

export class UserResponseDTO {
    constructor(user) {
        this.id = user._id;
        this.email = user.email;
        this.full_name = `${user.first_name} ${user.last_name}`;
        this.role = user.role;
    }
}

export class CreateUserDTO {
    constructor(userData) {
        this.first_name = userData.first_name;
        this.last_name = userData.last_name;
        this.email = userData.email?.toLowerCase();
        this.age = userData.age;
        this.password = userData.password;
        this.role = userData.role || 'user';
    }

    validate() {
        if (!this.first_name || !this.last_name || !this.email || !this.age || !this.password) {
            throw new Error('Todos los campos son requeridos');
        }

        if (this.age < 18) {
            throw new Error('Debes ser mayor de 18 años');
        }

        const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
        if (!emailRegex.test(this.email)) {
            throw new Error('Email inválido');
        }

        if (this.password.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres');
        }

        return true;
    }
}