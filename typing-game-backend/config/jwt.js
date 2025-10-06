const jwtConfig = {
  secret: process.env.JWT_SECRET || 'typing_game_fallback_secret_key_2024',
  expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  issuer: process.env.JWT_ISSUER || 'typing-game-api',
  audience: process.env.JWT_AUDIENCE || 'typing-game-users'
};

module.exports = jwtConfig;