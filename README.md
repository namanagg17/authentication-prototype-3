# Prototype 3 - Centralized Authentication + Distributed ABAC

This repository implements Prototype 3 of the authentication and authorization architecture study.

## Architecture Overview

Prototype 3 uses:

- Centralized Authentication through a dedicated Identity Provider (IdP)
- Distributed Authorization using Attribute-Based Access Control (ABAC)
- JWT-based propagation of user attributes
- Local authorization decisions within each service

Unlike Prototype 2, there is no centralized policy engine. Services evaluate access decisions locally using attributes embedded in JWTs.

## Design Philosophy

Authenticate once centrally, authorize locally.

The Identity Provider issues JWTs containing user attributes such as subscription tier, country, and account status. Each service independently evaluates authorization policies based on these claims.

## Advantages

- No authorization network hop
- Lower request latency
- No centralized authorization bottleneck
- Better scalability
- Improved availability

## Disadvantages

- Policy updates require service changes
- Authorization logic can become duplicated
- Consistent policy enforcement is harder across services

## Components

- Identity Provider (IdP)
- Shopping Service
- Prime Service
- Music Service

## Running the System

### Install Dependencies

bash ./install-and-build.sh 

### Start Services

bash ./start-all.sh 

### Services

- IdP: http://localhost:3000
- Shopping Service: http://localhost:3001
- Prime Service: http://localhost:3002
- Music Service: http://localhost:3003

## Test Accounts

Premium User:
- Email: premium@email.com
- Password: password123

Free User:
- Email: free@email.com
- Password: password123
