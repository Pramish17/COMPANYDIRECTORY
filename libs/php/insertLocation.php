<?php

ini_set('display_errors', 'Off');
ini_set('log_errors', 'On');
error_reporting(E_ALL);

$executionStartTime = microtime(true);

include("config.php");

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');

try {

	$conn = new mysqli($cd_host, $cd_user, $cd_password, $cd_dbname, $cd_port, $cd_socket);

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "300";
	$output['status']['name'] = "Database connection failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;
}

// Validate input format server-side (mirrors the pattern attribute in the form).

$name = trim($_REQUEST['name'] ?? '');

if (!preg_match("~^[A-Za-z][A-Za-z '.-]{0,49}$~", $name)) {

	$output['status']['code'] = "422";
	$output['status']['name'] = "Invalid input.";
	$output['status']['description'] = "Special characters are not allowed. Please check the name.";
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

// Reject duplicate location names (case-insensitive) before inserting.

try {

	$check = $conn->prepare('SELECT `id` FROM `location` WHERE LOWER(TRIM(`name`)) = LOWER(TRIM(?))');

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

$check->bind_param("s", $name);
$check->execute();

if ($check->get_result()->num_rows > 0) {

	$output['status']['code'] = "409";
	$output['status']['name'] = "Duplicate record.";
	$output['status']['description'] = "A location named \"$name\" already exists.";
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

try {

	$query = $conn->prepare('INSERT INTO `location` (`name`) VALUES (?)');

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;
}

$query->bind_param("s", $name);
$query->execute();

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = [];

echo json_encode($output);

mysqli_close($conn);

?>
