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

// Validate input formats server-side (mirrors the pattern attributes in the form).

$name = trim($_REQUEST['name'] ?? '');

$errors = [];
if (!preg_match("~^[A-Za-z0-9][A-Za-z0-9 &'.-]{0,49}$~", $name)) { $errors[] = "name"; }
if (!filter_var($_REQUEST['locationID'] ?? '', FILTER_VALIDATE_INT)) { $errors[] = "location"; }
if (!filter_var($_REQUEST['id'] ?? '', FILTER_VALIDATE_INT))         { $errors[] = "id"; }

if (!empty($errors)) {

	$output['status']['code'] = "422";
	$output['status']['name'] = "Invalid input.";
	$output['status']['description'] = "Special characters are not allowed. Please check the " . implode(", ", $errors) . ".";
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

// Reject duplicate department names (case-insensitive), ignoring the row being edited.

try {

	$check = $conn->prepare('SELECT `id` FROM `department` WHERE LOWER(TRIM(`name`)) = LOWER(TRIM(?)) AND `id` != ?');

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

$check->bind_param("si", $name, $_REQUEST['id']);
$check->execute();

if ($check->get_result()->num_rows > 0) {

	$output['status']['code'] = "409";
	$output['status']['name'] = "Duplicate record.";
	$output['status']['description'] = "A department named \"$name\" already exists.";
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

try {

	$query = $conn->prepare('UPDATE `department` SET `name` = ?, `locationID` = ? WHERE `id` = ?');

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;
}

$query->bind_param("sii",
	$name,
	$_REQUEST['locationID'],
	$_REQUEST['id']
);

$query->execute();

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = [];

echo json_encode($output);

mysqli_close($conn);

?>
