
DROP TABLE IF EXISTS StudyRoom;

CREATE TABLE StudyRoom (
    RoomID INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    RoomNumber VARCHAR(10) NOT NULL,
    Capacity INT NOT NULL,
    HasWhiteboard BOOLEAN DEFAULT FALSE,
    HasTV BOOLEAN DEFAULT FALSE
);

-- Starter rooms (same as the front end's DummyData)
INSERT INTO StudyRoom (RoomNumber, Capacity, HasWhiteboard, HasTV) VALUES
    ('512', 4, TRUE, FALSE),
    ('514', 6, TRUE, TRUE),
    ('522', 2, FALSE, FALSE),
    ('613', 8, TRUE, TRUE),
    ('624', 4, FALSE, TRUE);
