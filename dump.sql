create table medicos(
    id serial primary key 
    nome text not null
    especildade text not null
    crm number 

)

insert into medicos (id,nome,especialidade,crm)
values
(1,'Aline vieira','endocrinologista',23456)


create table pacientes (
    id serial primary key,
    nome text not null,
    idade number,
    telefone number,
    email text unique not null
    cep text not null,
    rua text,
    municpio text
    estado text
    nacionalidade text 
)


create table colaborador (
    id serial primary key,
    nome text not null,
    idade number,
    email text unique not null,
    senha text not null,
  perfil text not null
);

