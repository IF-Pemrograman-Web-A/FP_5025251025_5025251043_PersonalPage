set foreign_key_checks = 0;
drop table if exists users, messages, projects, sections, media;
set foreign_key_checks = 1;

create table users (
    id int auto_increment primary key,
    username varchar(50) not null unique,
    slug varchar(50) not null unique,
    display_name varchar(100) not null,
    headline varchar(150) null,
    password_hash varchar(255) not null,
    created_at timestamp default current_timestamp
) engine=InnoDB default charset=utf8mb4;

create table media (
    id int auto_increment primary key,
    user_id int not null,
    filename varchar(255) not null,
    original_name varchar(255) not null,
    mime_type varchar(50) not null,
    size_bytes int not null,
    created_at timestamp default current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
) engine=InnoDB default charset=utf8mb4;

create table sections (
    id int auto_increment primary key,
    user_id int not null,
    slug varchar(50) not null,
    title varchar(100) not null,
    content text not null,
    image_id int null,
    sort_order int not null default 0,
    status enum('draft', 'published') not null default 'draft',
    updated_at timestamp default current_timestamp on update current_timestamp,
    unique key uq_sections_user_slug (user_id, slug),
    foreign key (user_id) references users(id) on delete cascade,
    foreign key (image_id) references media(id) on delete set null
) engine=InnoDB default charset=utf8mb4;

create table projects (
    id int auto_increment primary key,
    user_id int not null,
    title varchar(150) not null,
    description text not null,
    link_url varchar(255) null,
    image_id int null,
    sort_order int not null default 0,
    status enum('draft', 'published') not null default 'draft',
    created_at timestamp default current_timestamp,
    updated_at timestamp default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade,
    foreign key (image_id) references media(id) on delete set null
) engine=InnoDB default charset=utf8mb4;

create table messages (
    id int auto_increment primary key,
    user_id int not null,
    name varchar(100) not null,
    email varchar(150) not null,
    message text not null,
    is_read tinyint(1) not null default 0,
    created_at timestamp default current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
) engine=InnoDB default charset=utf8mb4;
