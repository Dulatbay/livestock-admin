export type KeycloakTokenResponse = {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  token_type: string;
};

export type JwtPayload = {
  exp: number;
  iat: number;
  sub: string;
  preferred_username: string;
  name?: string;
  email?: string;
  resource_access?: {
    [clientId: string]: {
      roles: string[];
    };
  };
};

export type AuthUser = {
  username: string;
  name: string;
  roles: string[];
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};
