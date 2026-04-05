let userController = require('../controllers/users')
let jwt = require('jsonwebtoken')
let fs = require('fs')
let path = require('path')

// Load RSA keys for RS256 algorithm
let privateKey = fs.readFileSync(path.join(__dirname, '../private.key'), 'utf8')
let publicKey = fs.readFileSync(path.join(__dirname, '../public.key'), 'utf8')

module.exports = {
    privateKey,
    publicKey,
    CheckLogin: async function (req, res, next) {
        try {
            let token;
            if (req.cookies.TOKEN_NNPTUD_C3) {
                token = req.cookies.TOKEN_NNPTUD_C3
            } else {
                token = req.headers.authorization;
                if (!token || !token.startsWith("Bearer")) {
                    res.status(403).send({ message: "ban chua dang nhap" })
                    return;
                }
                token = token.split(' ')[1]
            }
            // Verify using RS256 public key
            let result = jwt.verify(token, publicKey, { algorithms: ['RS256'] });
            if (result.exp * 1000 < Date.now()) {
                res.status(403).send({ message: "ban chua dang nhap" })
                return;
            }
            let getUser = await userController.GetUserById(result.id);
            if (!getUser) {
                res.status(403).send({ message: "ban chua dang nhap" })
            } else {
                req.user = getUser;
                next();
            }
        } catch (error) {
            res.status(403).send({ message: "ban chua dang nhap" })
        }

    },
    checkRole: function (...requiredRoles) {
        return function (req, res, next) {
            let roleOfUser = req.user.role.name;
            if (requiredRoles.includes(roleOfUser)) {
                next();
            } else {
                res.status(403).send("ban khong co quyen")
            }
        }
    }
}