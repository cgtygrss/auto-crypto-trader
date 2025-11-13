import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

// Validation schemas for user endpoints
export const validateUserRegistration = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required'
    }),
    name: Joi.string().required().messages({
      'any.required': 'Name is required'
    }),
    role: Joi.string().valid('user', 'moderator', 'admin').default('user')
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

export const validateUserLogin = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

export const validateUserUpdate = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    name: Joi.string().optional(),
    email: Joi.string().email().optional(),
    role: Joi.string().valid('user', 'moderator', 'admin').optional(),
    isActive: Joi.boolean().optional()
  }).min(1);

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

export const validateUserId = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    id: Joi.string().required().messages({
      'any.required': 'User ID is required'
    })
  });

  const { error } = schema.validate(req.params);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

export const validateUserQuery = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    role: Joi.string().valid('user', 'moderator', 'admin').optional(),
    isActive: Joi.boolean().optional(),
    search: Joi.string().optional()
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  req.query = value;
  next();
};

export const validatePasswordChange = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    currentPassword: Joi.string().required().messages({
      'any.required': 'Current password is required'
    }),
    newPassword: Joi.string().min(6).required().messages({
      'string.min': 'New password must be at least 6 characters',
      'any.required': 'New password is required'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

// Validation schemas for token monitor endpoints
export const validateTokenTransactions = (req: Request, res: Response, next: NextFunction) => {
  const paramsSchema = Joi.object({
    tokenMint: Joi.string().required().length(44).messages({
      'string.length': 'Token mint address must be exactly 44 characters',
      'any.required': 'Token mint address is required'
    })
  });

  const querySchema = Joi.object({
    limit: Joi.number().integer().min(1).max(1000).default(100)
  });

  const { error: paramsError } = paramsSchema.validate(req.params);
  if (paramsError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: paramsError.details[0].message
    });
  }

  const { error: queryError, value } = querySchema.validate(req.query);
  if (queryError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: queryError.details[0].message
    });
  }

  req.query = value;
  next();
};

export const validateWhaleWallets = (req: Request, res: Response, next: NextFunction) => {
  const paramsSchema = Joi.object({
    tokenMint: Joi.string().required().length(44).messages({
      'string.length': 'Token mint address must be exactly 44 characters',
      'any.required': 'Token mint address is required'
    })
  });

  const querySchema = Joi.object({
    minAmount: Joi.number().min(0).default(1000),
    limit: Joi.number().integer().min(1).max(10000).default(1000)
  });

  const { error: paramsError } = paramsSchema.validate(req.params);
  if (paramsError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: paramsError.details[0].message
    });
  }

  const { error: queryError, value } = querySchema.validate(req.query);
  if (queryError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: queryError.details[0].message
    });
  }

  req.query = value;
  next();
};

export const validateTopBuyers = (req: Request, res: Response, next: NextFunction) => {
  const paramsSchema = Joi.object({
    tokenMint: Joi.string().required().length(44).messages({
      'string.length': 'Token mint address must be exactly 44 characters',
      'any.required': 'Token mint address is required'
    })
  });

  const querySchema = Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(20)
  });

  const { error: paramsError } = paramsSchema.validate(req.params);
  if (paramsError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: paramsError.details[0].message
    });
  }

  const { error: queryError, value } = querySchema.validate(req.query);
  if (queryError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: queryError.details[0].message
    });
  }

  req.query = value;
  next();
};

export const validateTopSellers = (req: Request, res: Response, next: NextFunction) => {
  const paramsSchema = Joi.object({
    tokenMint: Joi.string().required().length(44).messages({
      'string.length': 'Token mint address must be exactly 44 characters',
      'any.required': 'Token mint address is required'
    })
  });

  const querySchema = Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(20)
  });

  const { error: paramsError } = paramsSchema.validate(req.params);
  if (paramsError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: paramsError.details[0].message
    });
  }

  const { error: queryError, value } = querySchema.validate(req.query);
  if (queryError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: queryError.details[0].message
    });
  }

  req.query = value;
  next();
};

// Validation for Solana address parameter
export const validateSolanaAddress = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    address: Joi.string().required().length(44).messages({
      'string.length': 'Solana address must be exactly 44 characters',
      'any.required': 'Solana address is required'
    })
  });

  const { error } = schema.validate(req.params);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

// Validation for transaction history query
export const validateTransactionHistory = (req: Request, res: Response, next: NextFunction) => {
  const paramsSchema = Joi.object({
    address: Joi.string().required().length(44).messages({
      'string.length': 'Solana address must be exactly 44 characters',
      'any.required': 'Solana address is required'
    })
  });

  const querySchema = Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(10)
  });

  const { error: paramsError } = paramsSchema.validate(req.params);
  if (paramsError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: paramsError.details[0].message
    });
  }

  const { error: queryError, value } = querySchema.validate(req.query);
  if (queryError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: queryError.details[0].message
    });
  }

  req.query = value;
  next();
};

// Validation for user registration
export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required'
    }),
    name: Joi.string().required().messages({
      'any.required': 'Name is required'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

// Validation for user login
export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};

// Validation for refresh token
export const validateRefreshToken = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    refreshToken: Joi.string().required().messages({
      'any.required': 'Refresh token is required'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }

  next();
};