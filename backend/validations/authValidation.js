const Joi = require("joi");

const registerValidation = Joi.object({
  fname:    Joi.string().min(2).max(30).required(),
  lname:    Joi.string().min(2).max(30).required(),
  email:    Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role:     Joi.string().valid("candidate", "recruiter"),
  dob:      Joi.date().max("now").optional().allow(null, ""),
  company:  Joi.string().max(80).optional().allow(""),
});

const loginValidation = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

module.exports = { loginValidation, registerValidation };
