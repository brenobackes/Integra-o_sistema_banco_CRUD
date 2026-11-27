create database if not exists achados_perdidos;
use achados_perdidos;

create table Itens (
	Id_Itens int auto_increment primary key,
    Titulo varchar(100) not null,
    Descrição text,
    Local_Encontrado varchar(100) not null,
    Data_Encontro date not null,
    Status enum('Disponivel', 'Devolvido') not null default 'Disponivel',
    Retirado_Por varchar(100) default null
);

-- Inserindo registros iniciais para testar a leitura (READ);
insert into Itens (Titulo, descrição, Local_Encontrado, Data_Encontro) values
	('Garrafa Térmica Azul', 'Marca Stanley com adesivo de foguete', 'Quadra de Esportes', '2026-11-20'),
    ('Caderno de Cálculo', 'Capa Preta, espiral, sem nome', 'Laboratório 03', '2026-11-21'),
    ('Casaco Moletom Cinza', 'Tamanho M, encontrado na cadeira', 'Auditório', '2026-11-22');