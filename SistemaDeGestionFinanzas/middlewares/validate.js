import { validationResult, matchedData } from 'express-validator';

//Ejecuta validaciones
export function validate(validations) {
  return async (req, res, next) => {
    // Guarda el body original
    const bodyOriginal = { ...(req.body || {}) };
    
    await Promise.all(validations.map(v => v.run(req)));

    const result = validationResult(req);
    if (!result.isEmpty()) {
      return res.status(400).json({
        mensaje: 'Validación fallida',
        errores: result.array().map(e => ({
          campo: e.path,
          valor: e.value,
          mensaje: e.msg
        }))
      });
    }

    // Obtener solo los campos validados
    const cleaned = {
      body:   matchedData(req, { onlyValidData: true, includeOptionals: false, locations: ['body'] }),
      query:  matchedData(req, { onlyValidData: true, includeOptionals: false, locations: ['query'] }),
      params: matchedData(req, { onlyValidData: true, includeOptionals: false, locations: ['params'] })
    };
    if (Object.keys(cleaned.body).length > 0) {
      req.body = { ...bodyOriginal, ...cleaned.body };
    } else {
      req.body = bodyOriginal;
    }

    req.validated = cleaned;

    next();
  };
}