CREATE DATABASE IF NOT EXISTS expense_db;
USE expense_db;
CREATE TABLE IF NOT EXISTS users (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    user_name    VARCHAR(20)  NOT NULL   UNIQUE,
    email        VARCHAR(50)  NOT NULL   UNIQUE,
    password     VARCHAR(225)  NOT NULL ,
    is_active    BOOLEAN      NOT NULL   DEFAULT TRUE,
    created_at   TIMESTAMP    NOT NULL   DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    type ENUM('INCOME', 'EXPENSE') NOT NULL,
    category    VARCHAR(50)  NOT NULL,
    title       VARCHAR(50)  NOT NULL,
    amount      DECIMAL(10,2)  NOT NULL,
    date        date NOT NULL,
    description text,
    created_at  TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categories (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    name       VARCHAR(50)  NOT NULL,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (user_id, name)
);