---
title: JWT
catalog: true
date: 2025-03-23 23:03:10
subtitle:
header-img:
tags: General
---
# JWT

全名為 JSON Web Token (JWT)，是一種基於 JSON 的開放標準([RFC 7519](https://www.rfc-editor.org/rfc/rfc7519.html))，主要用於服務間傳遞信息，並可透過 HMAC、RSA、ECDSA 等演算法進行簽章驗證，以確保信息完整性與來源的可信度。

### 結構
主要由這三個部分組成：
1. Header
2. Payload
3. Signature

組合後的格式會像： `<Header>.<Payload>.<Signature>`

注意：Header 與 Payload 只經過 Base64URL 編碼，並未加密，任何人都能解碼讀取，因此不要放入密碼等敏感資料。

![](../jwt/jwt1.png)

#### Header
Header 通常包含兩個欄位：`alg` 為 Signature 使用的簽章演算法（必填），`typ` 為 token 類型，通常是 `JWT`（選填）：
```
{
  "alg": "RS256",
  "typ": "JWT"
}
```

#### Payload
Payload 內容通常就是 Claims 的部分，而 Claims 又分三個種類：
* `Registered claims`： 儲存一些標準公認的訊息，像是：`iss`、`sub`、`exp`...，詳見 [RFC-7519-section-4.1](https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1)
* `Public claims`：可自行定義的公開 claims，為避免名稱衝突，應向 IANA 註冊（[IANA JSON Web Token](https://www.iana.org/assignments/jwt/jwt.xhtml)）或使用不易衝突的名稱（例如 URI）
* `Private claims`：自定義的資訊，但要避免與上述的 claims 衝突

#### Signature
將 Base64URL 編碼後的 Header 與 Payload 以 `.` 串接，再用 Header 中指定的演算法簽章：HMAC（如 HS256）使用雙方共用的 secret；RSA、ECDSA（如 RS256）則用私鑰簽章、公鑰驗證，本篇實作即為後者。

### 實作

首先產生出一對 RSA key pair 並放置於 cert 資料夾
```
# 生成 private key
openssl genpkey -algorithm RSA -out cert/test -pkeyopt rsa_keygen_bits:4096
# 生成 public key
openssl rsa -pubout -in cert/test -out cert/test.pub
```

main.go
```go
package main

import (
	"fmt"
	"os"
	"time"

	"test/token"

	"github.com/golang-jwt/jwt/v4"
)

func main() {
	privateKey, err := os.ReadFile("cert/test")
	if err != nil {
		fmt.Printf("Error reading private key file: %v\n", err)
		return
	}

	publicKey, err := os.ReadFile("cert/test.pub")
	if err != nil {
		fmt.Printf("Error reading public key file: %v\n", err)
		return
	}
	claims := jwt.MapClaims{
		"name": "John Doe",
		"role": "admin",
		"exp":  time.Now().Add(time.Hour * 24).Unix(),
	}

	jwtToken := token.NewJWT(privateKey, publicKey)

	token, err := jwtToken.Generate(claims)
	if err != nil {
		fmt.Printf("Error generating JWT: %v\n", err)
		return
	}
	fmt.Println("Token: ", token)

	claims, err = jwtToken.Validate(token)
	if err != nil {
		fmt.Printf("Error validating JWT: %v\n", err)
		return
	}

	fmt.Printf("Verified JWT claims: %v\n", claims)
}
```


jwt.go
```go
package token

import (
	"fmt"

	"github.com/golang-jwt/jwt/v4"
)

type JWT struct {
	privateKey []byte
	publicKey  []byte
}

func NewJWT(privateKey []byte, publicKey []byte) JWT {
	return JWT{
		privateKey: privateKey,
		publicKey:  publicKey,
	}
}

func (j JWT) Generate(claims jwt.MapClaims) (string, error) {
	key, err := jwt.ParseRSAPrivateKeyFromPEM(j.privateKey)
	if err != nil {
		return "", fmt.Errorf("error parsing private key: %v", err)
	}

	token, err := jwt.NewWithClaims(jwt.SigningMethodRS256, claims).SignedString(key)
	if err != nil {
		return "", fmt.Errorf("error signing token: %v", err)
	}

	return token, nil
}

func (j JWT) Validate(tokenString string) (jwt.MapClaims, error) {
	key, err := jwt.ParseRSAPublicKeyFromPEM(j.publicKey)
	if err != nil {
		return nil, fmt.Errorf("error parsing public key: %v", err)
	}

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodRSA); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return key, nil
	})
	if err != nil {
		return nil, fmt.Errorf("error parsing token: %v", err)
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
		return claims, nil
	} else {
		return nil, fmt.Errorf("invalid token")
	}
}
```

Repo：https://github.com/maxlin0523/jwt-demo

# Reference
[JWT 的運作原理是什麼？](https://www.explainthis.io/zh-hant/swe/jwt)

[Introduction to JSON Web Tokens](https://jwt.io/introduction)

[Creating and validating a JWT RSA token in Golang](https://www.inanzzz.com/index.php/post/kdl9/creating-and-validating-a-jwt-rsa-token-in-golang)